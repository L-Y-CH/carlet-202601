export type DBConnection = {
  url: string;
  port: number;
  user: string;
  password: string;
  dbName: string;
};

export type App = {
  domain: string;
  port: number;
  env: string;
};
