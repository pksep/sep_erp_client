module.exports = {
  devServer: {
    compress: true,
    allowedHosts: 'all',
    open: true
  },
  outputDir: 'build',
  css: {
    loaderOptions: {
      sass: {
        additionalData: `@import "@/assets/scss/_global.scss";`
      }
    }
  }
};
