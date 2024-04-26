module.exports = {
  devServer: {
    compress: true,
    allowedHosts: 'all',
    open: true
  },
  outputDir: 'build',
  configureWebpack: {
    resolve: {
      fallback: {
        crypto: require.resolve('crypto-browserify')
      }
    }
  }
};
