export async function resolve(specifier, context, next) {
  if (specifier === '@gokulsaraswat/config') {
    return { url: new URL('./config-stub.mjs', import.meta.url).href, shortCircuit: true };
  }
  return next(specifier, context);
}
