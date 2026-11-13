import mysql from 'mysql2/promise';

export async function createDatabase(
    dbName: string,
    options?: { tableSql?: string }
): Promise<void> {
    if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
        throw new Error(`Invalid database name: "${dbName}"`);
    }

    const connection = await mysql.createConnection({
        host: process.env.MYSQL_HOST ?? '127.0.0.1',
        port: Number(process.env.MYSQL_PORT ?? 3306),
        user: process.env.MYSQL_USER ?? 'root',
        password: process.env.MYSQL_PASSWORD,
    });

    try {
        await connection.query(
            `CREATE DATABASE IF NOT EXISTS \`${dbName}\`
       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
        );
        console.log(`Database "${dbName}" is ready.`);

        if (options?.tableSql) {
            await connection.query(`USE \`${dbName}\``);
            await connection.query(options.tableSql);
            console.log('Table created.');
        }
    } finally {
        await connection.end();
    }
}