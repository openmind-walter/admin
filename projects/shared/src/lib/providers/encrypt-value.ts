export async function hashUsernameSHA256(username: string | undefined) {
  // Convert the string to an ArrayBuffer using TextEncoder (UTF-8 by default)
  const textEncoder = new TextEncoder();
  const data = textEncoder.encode(username);

  // Perform the SHA-256 hash
  const hashBuffer = await crypto.subtle.digest('SHA-256', data); // hash the data

  // Convert the ArrayBuffer to a hexadecimal string
  const hashArray = Array.from(new Uint8Array(hashBuffer)); // convert buffer to byte array
   // convert bytes to hex string
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
