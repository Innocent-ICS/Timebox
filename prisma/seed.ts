import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database with test tasks...');

    const statuses = ['TODO', 'IN_PROGRESS', 'DONE'];
    const priorities = ['LOW', 'MEDIUM', 'HIGH'];

    const tasks = [];

    for (let i = 1; i <= 20; i++) {
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const priority = priorities[Math.floor(Math.random() * priorities.length)];
        const daysOffset = Math.floor(Math.random() * 10) - 2; // -2 to +7 days
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + daysOffset);

        tasks.push({
            title: `Test Task ${i}`,
            description: `This is a generated test task number ${i}`,
            status: status,
            priority: priority,
            dueDate: dueDate,
            estimatedTime: 30 + Math.floor(Math.random() * 120), // 30-150 mins
            source: 'MANUAL',
        });
    }

    for (const task of tasks) {
        await prisma.task.create({
            data: task,
        });
    }

    console.log('Successfully created 20 test tasks.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
