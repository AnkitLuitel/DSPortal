const webpack = require("webpack");
const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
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
    new webpack.DefinePlugin({
      "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV),
      "process.env.API_URL": JSON.stringify(
        "https://devclientportalapi.lmgholdings.com"
      ),
       "process.env.CP_URL": JSON.stringify(
        "https://dev.myaccount.lifesafer.com"
      ),
      "process.env.HTTPS": JSON.stringify("true"),
      "process.env.HOST": JSON.stringify("dev.myaccount.lifesafer.com"),
      "process.env.REACT_APP_GOOGLE_KEY": JSON.stringify(
        "AIzaSyB1yl81uRRW2LEVyLT8maDVs-1D63_TYAo"
      ),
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
        use: ["style-loader", "css-loader", "less-loader"],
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
