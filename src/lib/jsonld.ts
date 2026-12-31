/** JSON-LD serializer hardened against </script> breakout. */
export const ldJson = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");
