import Handlebars from 'handlebars';

/**
 * Resolves Handlebars template placeholders in a string against a context object.
 * e.g., resolveTemplate('Hello {{name}}', { name: 'World' }) => 'Hello World'
 *
 * Returns the original string unchanged if it contains no template expressions.
 */
export function resolveTemplate(
  template: string,
  context: Record<string, unknown>
): string {
  if (!template || !template.includes('{{')) {
    return template;
  }

  try {
    const compiled = Handlebars.compile(template, { noEscape: true });
    return compiled(context);
  } catch {
    // If template compilation fails, return the original string
    return template;
  }
}

/**
 * Recursively resolves all string values in an object using Handlebars templates.
 * Non-string values are returned as-is.
 */
export function resolveTemplatesInObject(
  obj: Record<string, unknown>,
  context: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      result[key] = resolveTemplate(value, context);
    } else if (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value)
    ) {
      result[key] = resolveTemplatesInObject(
        value as Record<string, unknown>,
        context
      );
    } else {
      result[key] = value;
    }
  }

  return result;
}
