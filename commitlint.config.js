export default {
  extends: ['@commitlint/config-conventional'],
  // Dependabot writes long changelog lines in commit bodies, which would fail the line-length rule.
  ignores: [(message) => /^(build|ci)\(deps(-dev)?\): bump /.test(message)],
};
