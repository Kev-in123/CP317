import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { createDatabase } from '@/lib/createDatabase';


export async function GET() {
    try {
        const [rows] = await pool.query('SELECT id, name, email FROM users LIMIT 20');
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}

await createDatabase('nextjs_db', {
  tableSql: `
    CREATE TABLE IF NOT EXISTS vehicles (
     id INT AUTO_INCREMENT PRIMARY KEY,
     make VARCHAR(100) NOT NULL,
     model VARCHAR(100) NOT NULL,
     category VARCHAR(100) NOT NULL,
     rate FLOAT,
     availability BOOL
     
    )
  `,
});



export default function FleetPage() {
    return (
        <main>
            <h1>Staff Fleet Management</h1>
            <p>Fleet page is working.</p>
        </main>
    );
}