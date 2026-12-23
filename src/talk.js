// How long a line of speech takes: typed out letter by letter, then left up long enough to finish reading.
export const LETTERS = 34 // per second
export const linger = (text) => 1 + text.length * 0.02
export const sayingTakes = (text) => text.length / LETTERS + linger(text)
