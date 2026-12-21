const HtmlWebpackPlugin = require('html-webpack-plugin')

// A single static HTML entry serves all eight React templates via hash routes.
module.exports = [
  new HtmlWebpackPlugin({
    template: './src/index.html',
    filename: 'index.html',
    favicon: './src/favicon.svg',
    chunks: ['index']
  })
]
