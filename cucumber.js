module.exports = {
  default: {
    requireModule: ['tsx/cjs'],
    require: ['features/support/**/*.ts', 'features/steps/**/*.ts'],
    format: ['pretty', 'html:reports/cucumber-report.html'],
  },
};