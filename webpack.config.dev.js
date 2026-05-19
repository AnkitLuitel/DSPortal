const webpack = require("webpack");
const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const webpackBundleAnalyzer = require("webpack-bundle-analyzer");
const ESLintPlugin = require("eslint-webpack-plugin");

process.env.NODE_ENV = "development";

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
        "https://devclientportalapi.lmgholdings.com"
        // "http://localhost/ClientPortalWebAPI"
      ),
      "process.env.CP_URL": JSON.stringify(
        "https://devclientportalfront.lmgholdings.com"
      ),
      "process.env.HTTPS": JSON.stringify("true"),
      "process.env.HOST": JSON.stringify("devclientportal.lmgholdings.com"),
      "process.env.REACT_APP_GOOGLE_KEY": JSON.stringify(
        "AIzaSyBlvmwJbNs9ah476bT3y33Y98YAoZMaMGs"
      ),
      // "process.env.REACT_APP_GOOGLE_KEY": JSON.stringify(
      //   "AIzaSyB1yl81uRRW2LEVyLT8maDVs-1D63_TYAo"
      // ),
      "process.env.REACT_APP_RECAPTCHA_KEY": JSON.stringify(
        "6LfO8accAAAAAF2CsfrK31i_krkM2J1kMtVmOOpo"
      ),
      "process.env.REACT_APP_ENV": JSON.stringify("development"),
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
