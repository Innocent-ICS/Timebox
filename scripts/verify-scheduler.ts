
import { prisma } from '../lib/prisma';
import { scheduleOptimal, getScheduleStats } from '../lib/scheduler';

async function testScheduler() {
    console.log('Testing Scheduler Logic...');

    // 1. Setup: Create some test tasks
    console.log('\nSetting up test tasks...');

    // Clean up previous test tasks if any (optional, be careful)
    // await prisma.task.deleteMany({ where: { title: { startsWith: 'TEST_TASK_' } } });

    const parentTask = await prisma.task.create({
        data: {
            title: 'TEST_TASK_Parent',
            estimatedTime: 120, // 2 hours
            priority: 'HIGH',
            status: 'TODO'
        }
    });

    const childTask1 = await prisma.task.create({
        data: {
            title: 'TEST_TASK_Child1',
            estimatedTime: 60, // 1 hour
            priority: 'MEDIUM',
            status: 'TODO',
            parentId: parentTask.id
        }
    });

    const childTask2 = await prisma.task.create({
        data: {
            title: 'TEST_TASK_Child2',
            estimatedTime: 30, // 30 mins
            priority: 'LOW',
            status: 'TODO',
            parentId: parentTask.id
        }
    });

    console.log('Created tasks:', [parentTask.id, childTask1.id, childTask2.id]);

    try {
        // 2. Run Scheduler
        console.log('\nRunning scheduleOptimal...');
        const schedule = await scheduleOptimal({ start: 9, end: 17 });

        console.log(`Scheduled ${schedule.length} tasks.`);

        // 3. Verify
        const stats = await getScheduleStats(schedule);
        console.log('Schedule Stats:', stats);

        // Check if our test tasks are in the schedule
        const scheduledTestTasks = schedule.filter(s => s.title.startsWith('TEST_TASK_'));

        if (scheduledTestTasks.length === 3) {
            console.log('PASS: All test tasks scheduled.');
        } else {
            console.warn(`WARN: Expected 3 test tasks, found ${scheduledTestTasks.length}`);
        }

        // Check dependencies (Parent should be after children? No, usually dependencies mean A needs B. 
        // In the code: node.dependencies.push(task.parentId); -> Child depends on Parent?
        // Let's check lib/scheduler.ts:58: node.dependencies.push(task.parentId);
        // So if task has parentId, it depends on parent. Parent must finish before Child starts.

        const sParent = schedule.find(s => s.taskId === parentTask.id);
        const sChild1 = schedule.find(s => s.taskId === childTask1.id);

        if (sParent && sChild1) {
            console.log(`Parent End: ${sParent.endTime.toISOString()}`);
            console.log(`Child Start: ${sChild1.startTime.toISOString()}`);

            if (sChild1.startTime >= sParent.endTime) {
                console.log('PASS: Dependency respected (Child starts after Parent finishes)');
            } else {
                console.error('FAIL: Child starts before Parent finishes');
            }
        }

    } catch (error) {
        console.error('FAIL: Scheduler Test threw an error:', error);
    } finally {
        // Cleanup
        console.log('\nCleaning up...');
        await prisma.task.deleteMany({
            where: {
                id: { in: [parentTask.id, childTask1.id, childTask2.id] }
            }
        });
        console.log('Done.');
    }
}

testScheduler();
