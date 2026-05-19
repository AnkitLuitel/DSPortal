const webpack = require("webpack");
const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const webpackBundleAnalyzer = require("webpack-bundle-analyzer");
const ESLintPlugin = require("eslint-webpack-plugin");

process.env.NODE_ENV = "test";

module.exports = {
  mode: "development",
  target: "web",
  devtool: "cheap-module-source-map",
  entry: "./src/index",
  output: {
    path: path.resolve(__dirname, "build"),
    publicPath: "/",
    filename: "bundle.js",
  },
  devServer: {
    client: {
      logging: "warn",
      overlay: true,
    },
    devMiddleware: {
      stats: "minimal",
    },
    historyApiFallback: true,
    allowedHosts: "all",
  },
  plugins: [
    // new webpackBundleAnalyzer.BundleAnalyzerPlugin({ analyzerMode: "static" }),
    new MiniCssExtractPlugin({ filename: "[name].[contenthash].css" }),
    new webpack.DefinePlugin({
      "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV),
      "process.env.API_URL": JSON.stringify(
        "https://test2clientportalapi.lmgholdings.com"
      ),
       "process.env.CP_URL": JSON.stringify(
        "https://test2clientportalfront.lmgholdings.com"
      ),
      "process.env.HTTPS": JSON.stringify("true"),
      "process.env.HOST": JSON.stringify("test2clientportal.lmgholdings.com"),
      "process.env.REACT_APP_GOOGLE_KEY": JSON.stringify(
        "AIzaSyBlvmwJbNs9ah476bT3y33Y98YAoZMaMGs"
      ),
      "process.env.REACT_APP_RECAPTCHA_KEY": JSON.stringify(
        "6LeWvzEeAAAAALlfwr1ufe05wafffbP6N8-eQ1pk"
      ),
      "process.env.REACT_APP_ENV": JSON.stringify("test"),
       "process.env.REACT_APP_GOOGLE_MAP_ID": JSON.stringify(
        "456800fd87af0d8dfc36e22a"
      ),
    }),
    new HtmlWebpackPlugin({
      template: "./src/index.html",
      favicon: "./src/_images/favicon.png",
      minify: {
        removeComments: true,
        collapseWhitespace: true,
        removeRedundantAttributes: true,
        useShortDoctype: true,
        removeEmptyAttributes: true,
        removeStyleLinkTypeAttributes: true,
        keepClosingSlash: true,
        minifyJS: true,
        minifyCSS: true,
        minifyURLs: true,
      },
    }),
    new ESLintPlugin({ extensions: ["js", "jsx"] }),
  ],
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: ["babel-loader"],
      },
      {
        test: /\.(less|css)$/,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: "css-loader",
            options: {
              sourceMap: true,
            },
          },
          // {
          //   loader: "postcss-loader",
          //   options: { plugins: () => [require("cssnano")], sourceMap: true },
          // },
        ],
      },
      {
        test: /\.(png|svg|jpg|gif)$/,
        use: [
          {
            loader: "file-loader",
            options: {
              name: "[name].[ext]",
              outputPath: "./src/_images/",
            },
          },
        ],
      },
      {
        test: /\.(pdf)$/,
        use: [
          {
            loader: "file-loader",
            options: {
              name: "[name].[ext]",
            },
          },
        ],
      },
      {
        test: /\.html$/,
        use: ["html-loader"],
      },
    ],
  },
  resolve: {
    mainFiles: ["index", "Index"],
    extensions: [".js", ".jsx"],
    alias: {
      "@": path.resolve(__dirname, "src/"),
    },
  },
};
