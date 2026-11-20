// Code généré avec l'aide de ChatGPT (IA)

// Rejette la promesse si elle ne se termine pas à temps.
// Utile car Firestore attend indéfiniment quand le réseau n'a pas d'accès internet.
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  message: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;

  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), timeoutMs);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
