// How two computers find each other, for free and without an account. This is the only file that knows about the internet.
// They leave a scrambled note at a few public meeting points, find each other there, and from then on talk directly. Nobody in between can read any of it.
// Two windows on one computer don't need any of that: they talk through the browser.
const LIBRARY = 'https://cdn.jsdelivr.net/npm/trystero@0.27.0/+esm' // only fetched once somebody wants to play together
const NOBODY_AFTER = 25 // seconds of knocking
const OFFLINE_AFTER = 12
const TRIES = 2 // at a direct line, before it says that this isn't going to work

// Easy to say out loud, and easy to type.
const FIRST = 'soapy bubbly foamy minty squeaky slippery fluffy sparkly drippy shiny wobbly splashy lemony frothy rinsed scrubbed tidy sudsy damp steamy fuzzy creamy breezy polished'.split(' ')
const SECOND = 'yellow pink golden tiny giant sleepy grumpy dancing singing flying hidden brave lazy hungry royal secret noisy polite dizzy jolly humble fancy curious heroic'.split(' ')
const THIRD = 'duck sponge bucket mop towel loofah plunger faucet bathtub slipper bathrobe drain teapot sock pillow broom puddle hippo walrus otter penguin goose snail lobster'.split(' ')

export function newCode() {
  const roll = crypto.getRandomValues(new Uint32Array(4))
  return [FIRST, SECOND, THIRD].map((words, i) => words[roll[i] % words.length]).concat(100 + (roll[3] % 900)).join('-')
}
// However somebody types it: capitals, spaces, or the whole link. Null if it can't be one.
export function readCode(text) {
  const [, code] = decodeURIComponent(String(text)).toLowerCase().trim().replace(/^.*#(crew=)?/, '').replace(/[\s_,.]+/g, '-').match(/^([a-z]+-[a-z]+-[a-z]+-\d{3})$/) ?? []
  return code ?? null
}

// id: what this computer calls itself. hosting: whether it's the one everybody comes to.
// onMeets(id): there's a line to them. onLoses(id): there isn't anymore, though it may come back. onHears(id, raw).
// onVoice(id, stream): somebody's microphone, or null once it's closed.
// onTrouble(why): 'offline' if the meeting points can't be reached, 'nobody' if nobody is there, 'blocked' if they found each other and still can't get a line.
export function openDoor({ code, id, hosting, onMeets, onLoses, onHears, onTrouble, onVoice = () => {} }) {
  const ways = new Map() // by id: every way to reach them, the best one first. { how, put(raw, fast) }
  let closed = false
  let refused = 0
  let room = null
  let sockets = () => ({})
  const voices = new Map() // by id, his own too: what everybody says into a microphone
  const wants = (them) => hosting !== them.hosting // guests only talk to the inviter
  const best = (who) => ways.get(who)?.[0]

  function found(who, way) {
    if (closed) return
    const had = ways.get(who) ?? []
    const isNew = !had.length
    ways.set(who, [...had.filter(({ how }) => how !== way.how), way].sort((a, b) => a.rank - b.rank))
    if (isNew) onMeets(who)
  }
  function lost(who, how) {
    if (!ways.has(who)) return
    const left = ways.get(who).filter((way) => way.how !== how)
    left.length ? ways.set(who, left) : ways.delete(who)
    if (how === 'net') shuts(who)
    if (!left.length && !closed) onLoses(who)
  }

  // --- Voices ---
  // Guests only have a line to the inviter, so the inviter's computer passes voices on. They stay as scrambled on the way as everything else.
  const peerOf = (who) => ways.get(who)?.find(({ how }) => how === 'net')?.peer
  function speaks(who, stream, to) {
    const peer = peerOf(to)
    if (peer && to !== who) room.addStream(stream, { target: peer, metadata: { who } })?.catch?.(() => {})
  }
  function shuts(who) {
    const stream = voices.get(who)
    if (!stream) return
    voices.delete(who)
    try { room?.removeStream(stream) } catch { /* they were gone already */ }
    if (who !== id) onVoice(who, null)
  }

  // --- In the same browser ---
  const tabs = typeof BroadcastChannel === 'function' ? new BroadcastChannel(`clean-game ${code}`) : null
  const shout = (m) => tabs?.postMessage({ from: id, hosting, ...m })
  if (tabs) {
    tabs.onmessage = ({ data }) => {
      if (closed || !data || data.from === id || (data.to && data.to !== id)) return
      if (!wants(data)) return
      if (data.bye) return lost(data.from, 'tab')
      if (!ways.get(data.from)?.some(({ how }) => how === 'tab')) {
        found(data.from, { how: 'tab', rank: 0, put: (raw) => shout({ to: data.from, raw }) })
        shout({ to: data.from })
      }
      if (data.raw) onHears(data.from, data.raw)
    }
    shout({})
  }

  // --- Over the internet ---
  async function knock() {
    let library
    try {
      library = await import(LIBRARY)
    } catch {
      return !closed && !ways.size && onTrouble('offline')
    }
    if (closed) return
    sockets = library.getRelaySockets ?? sockets
    // Only the inviter calls out, and guests only answer. If everybody called everybody, two of them would talk at the same moment and neither would hear the other.
    room = library.joinRoom({ appId: 'clean-game-crew', password: code, identity: 'none', passive: !hosting }, code)
    const names = new Map() // what the library calls them, and what they call themselves
    const hi = room.makeAction('hi')
    const talk = room.makeAction('talk')
    room.onPeerJoin(({ peerId }) => hi.send({ id, hosting }, { target: peerId }))
    room.onPeerLeave(({ peerId }) => lost(names.get(peerId), 'net'))
    hi.onMessage((them, { peerId }) => {
      if (closed || !them || typeof them.id !== 'string' || !wants(them)) return
      names.set(peerId, them.id)
      refused = 0
      const quick = quickly(room.getPeers()[peerId]?.connection, (raw) => onHears(them.id, raw))
      found(them.id, {
        how: 'net', rank: 1, peer: peerId,
        put(raw, fast) {
          if (fast && quick?.readyState === 'open') {
            if (quick.bufferedAmount < 20000) quick.send(JSON.stringify(raw))
          } else talk.send(raw, { target: peerId })?.catch?.(() => {})
        },
      })
      for (const [who, stream] of voices) if (hosting || who === id) speaks(who, stream, them.id)
    })
    room.onPeerStream((stream, { peerId, metadata }) => {
      const from = names.get(peerId)
      const who = hosting ? from : metadata?.who
      if (closed || !from || typeof who !== 'string' || who === id) return
      voices.set(who, stream)
      onVoice(who, stream)
      if (hosting) for (const to of ways.keys()) speaks(who, stream, to)
    })
    talk.onMessage((raw, { peerId }) => names.has(peerId) && onHears(names.get(peerId), raw))
    room.onError((error) => {
      if (closed || error.code !== 'peer-connect-failed') return
      if (++refused === TRIES && !ways.size) onTrouble('blocked')
    })
  }
  // A second, sloppier line next to the first: if something gets lost there, nobody waits for it. Not every browser can.
  function quickly(connection, hears) {
    try {
      const channel = connection.createDataChannel('quick', { negotiated: true, id: 77, ordered: false, maxRetransmits: 0 })
      channel.onmessage = ({ data }) => { try { hears(JSON.parse(data)) } catch { /* half a word */ } }
      return channel
    } catch {
      return null
    }
  }
  knock()

  let knocking = 0
  const timer = setInterval(() => {
    knocking++
    if (closed || ways.size) return void (ways.size && (knocking = 0))
    if (tabs && knocking % 2 === 0) shout({})
    const open = Object.values(sockets()).some((socket) => (socket.socket ?? socket).readyState === 1)
    if (knocking === OFFLINE_AFTER && !open) onTrouble('offline')
    else if (!hosting && knocking === NOBODY_AFTER && !refused) onTrouble('nobody')
  }, 1000)

  return {
    send: (who, raw, fast) => best(who)?.put(raw, fast),
    // Which way they came: 'tab' or 'net'.
    how: (who) => best(who)?.how ?? null,
    room: () => room,
    // His own microphone, or null to close it.
    voice(stream) {
      shuts(id)
      if (!stream) return
      voices.set(id, stream)
      for (const to of ways.keys()) speaks(id, stream, to)
    },
    // The last word gets a moment to arrive.
    close() {
      if (closed) return
      closed = true
      clearInterval(timer)
      setTimeout(() => {
        shout({ bye: true })
        tabs?.close()
        room?.leave()
      }, 400)
    },
  }
}
