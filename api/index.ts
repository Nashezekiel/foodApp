import serverless from "serverless-http";
import { createServer } from "../server";

export const config = {
  runtime: "nodejs20.x",
};

const app = createServer();

export default serverless(app);
