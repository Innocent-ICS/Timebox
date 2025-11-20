
import { estimateTaskTime, breakdownTask } from '../lib/ai';

async function testAI() {
    console.log('Testing AI Integration...');

    const taskDescription = "Build a simple todo list app with React and TypeScript";

    console.log(`\nTask: ${taskDescription}`);

    try {
        console.log('\nEstimating time...');
        const minutes = await estimateTaskTime(taskDescription);
        console.log(`Estimated Time: ${minutes} minutes`);

        if (minutes <= 0) {
            console.error('FAIL: Estimated time should be positive');
        } else {
            console.log('PASS: Time estimation returned a valid number');
        }

        console.log('\nBreaking down task...');
        const subtasks = await breakdownTask(taskDescription);
        console.log('Subtasks:');
        subtasks.forEach((task, i) => console.log(`${i + 1}. ${task}`));

        if (subtasks.length === 0 || (subtasks.length === 1 && subtasks[0] === 'Complete the task')) {
            console.warn('WARN: Breakdown might have failed or returned default');
        } else {
            console.log(`PASS: Received ${subtasks.length} subtasks`);
        }

    } catch (error) {
        console.error('FAIL: AI Test threw an error:', error);
    }
}

testAI();
