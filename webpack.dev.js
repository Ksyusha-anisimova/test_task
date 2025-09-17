const { merge } = require('webpack-merge');
const common = require('./webpack.common.js');
const path = require('path');

module.exports = merge(common, {
    mode: 'development',
    devtool: 'eval-source-map',
    devServer: {
        static: path.resolve(__dirname, 'public'),
        port: 5173,
        historyApiFallback: true,
        hot: true,
        open: true
    },
    module: {
        rules: [
            {
                test: /\.css$/i,
                use: [
                    'style-loader',
                    {
                        loader: 'css-loader',
                        options: { importLoaders: 1, modules: false }
                    },
                    'postcss-loader'
                ]
            }
        ]
    },
    optimization: {
        runtimeChunk: 'single'
    }
});
