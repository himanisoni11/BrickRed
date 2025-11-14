import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const session = await getSession(req, res);
    if (!session) {
        return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    const { slug, start, end } = req.query;

    if (!slug || typeof slug !== 'string') {
        return res.status(400).json({ error: { message: 'Invalid team slug' } });
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: { message: 'Method not allowed' } });
    }

    try {
        // Find team by slug
        const team = await prisma.team.findUnique({
            where: { slug },
            select: { id: true },
        });

        if (!team) {
            return res.status(404).json({ error: { message: 'Team not found' } });
        }

        // Build filter
        const filters: any = { teamId: team.id };

        if (start && end) {
            filters.createdAt = {
                gte: new Date(start as string),
                lte: new Date(end as string),
            };
        }

        // Fetch users
        const users = await prisma.user.findMany({
            where: filters,
        });

        if (!users.length) {
            return res.status(404).json({ error: { message: 'No users found' } });
        }

        // Convert to CSV
        const headers = Object.keys(users[0]).join(',') + '\n';
        const rows = users.map(user => Object.values(user).join(',')).join('\n');
        const csv = headers + rows;

        // Send CSV
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=${slug}-users.csv`
        );
        return res.status(200).send(csv);
    } catch (error) {
        console.error('CSV download error:', error);
        return res.status(500).json({ error: { message: 'Internal server error' } });
    }
}
