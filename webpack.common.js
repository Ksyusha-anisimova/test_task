const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
    entry: path.resolve(__dirname, 'src/index.js'),
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: 'assets/js/[name].[contenthash].js',
        chunkFilename: 'assets/js/[name].[contenthash].chunk.js',
        clean: true,
        publicPath: '/',
    },
    resolve: {
        extensions: ['.js', '.jsx'],
        alias: {
            '@':       require('path').resolve(__dirname, 'src'),
            '@app':    require('path').resolve(__dirname, 'src/app'),
            '@pages':  require('path').resolve(__dirname, 'src/pages'),
            '@widgets':require('path').resolve(__dirname, 'src/widgets'),
            '@components': require('path').resolve(__dirname, 'src/components'),
            '@shared': require('path').resolve(__dirname, 'src/shared'),
            '@entities': require('path').resolve(__dirname, 'src/entities'),
            '@mocks':  require('path').resolve(__dirname, 'src/mocks'),
        },
    },

    module: {
        rules: [
            { test: /\.(js|jsx)$/, exclude: /node_modules/, use: 'babel-loader' },
            {
                test: /\.svg$/i,
                issuer: /\.[jt]sx?$/,
                use: ['@svgr/webpack'],
            },
            {
                test: /\.(png|jpe?g|gif|ico)$/i,
                type: 'asset',
                parser: { dataUrlCondition: { maxSize: 10 * 1024 } },
                generator: { filename: 'assets/img/[name][hash][ext][query]' },
            },
            {
                test: /\.(woff2?|ttf|otf|eot)$/,
                type: 'asset/resource',
                generator: { filename: 'assets/fonts/[name][hash][ext][query]' },
            },
        ],
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: path.resolve(__dirname, 'public/index.html'),
            // favicon: path.resolve(__dirname, 'public/favicon.ico'),
            inject: 'body',
        }),
    ],
};
