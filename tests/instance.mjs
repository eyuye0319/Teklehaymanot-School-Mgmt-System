// tests/instance.mjs
// Starts one API server for the tests: node --import tsx tests/instance.mjs <port>
// Its settings (DATA_FILE, DATABASE_URL, ADMIN_EMAIL, ...) come from the environment.

const port = Number(process.argv[2]);
const { default: app } = await import("../server/app.ts");
app.listen(port, () => process.send?.("ready"));
