// Node 18+ has built-in fetch

async function testMultiSolution() {
    try {
        // First, create a test question
        console.log('Creating test question...');
        const questionResponse = await fetch('http://localhost:3000/api/interview-questions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: '两数之和',
                category: '算法数据结构',
                level: 'entry',
                type: 'technical',
                company: 'LeetCode',
                question: '给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出和为目标值 target 的那两个整数，并返回它们的数组下标。\n\n你可以假设每种输入只会对应一个答案。但是，数组中同一个元素在答案里不能重复出现。\n\n你可以按任意顺序返回答案。',
                answer: '可以使用哈希表来解决这个问题，时间复杂度为O(n)。',
                tips: ['考虑使用哈希表优化查找时间', '注意处理重复元素的情况', '可以一次遍历完成'],
                relatedQuestions: ['三数之和', '四数之和', '两数相加'],
                tags: ['数组', '哈希表', 'LeetCode'],
                frequency: 95,
                likes: 1200,
                difficulty: 2,
            }),
        });

        const questionData = await questionResponse.json();
        if (!questionData.success) {
            console.error('Failed to create question:', questionData.message);
            return;
        }

        const questionId = questionData.question.id;
        console.log('Created question with ID:', questionId);

        // Add multiple solutions
        console.log('Adding solution 1: Brute Force');
        const solution1Response = await fetch('http://localhost:3000/api/interview-solutions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                questionId: parseInt(questionId),
                title: '暴力解法',
                content: '使用两层嵌套循环，对于每个元素，遍历数组的其余部分，看是否存在一个值等于目标值减去当前元素的值。',
                approach: '双重循环遍历数组，检查每对元素的和是否等于目标值。',
                timeComplexity: 'O(n²)',
                spaceComplexity: 'O(1)',
                codeExample: `function twoSum(nums, target) {
    for (let i = 0; i < nums.length; i++) {
        for (let j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] === target) {
                return [i, j];
            }
        }
    }
    return [];
}`,
                language: 'javascript',
                pros: ['简单易懂', '空间复杂度低', '不需要额外数据结构'],
                cons: ['时间复杂度高', '对于大数组性能差', '效率低下'],
                difficulty: 1,
                authorId: null, // No author
            }),
        });

        console.log('Adding solution 2: Hash Map');
        const solution2Response = await fetch('http://localhost:3000/api/interview-solutions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                questionId: parseInt(questionId),
                title: '哈希表解法（推荐）',
                content: '使用哈希表存储数组值及其索引，只需要一次遍历即可找到答案。对于每个元素，检查target减去当前元素的值是否存在于哈希表中。',
                approach: '遍历数组，用哈希表存储已访问的元素值和索引，检查complement是否存在。',
                timeComplexity: 'O(n)',
                spaceComplexity: 'O(n)',
                codeExample: `function twoSum(nums, target) {
    const map = new Map();
    
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        
        map.set(nums[i], i);
    }
    
    return [];
}`,
                language: 'javascript',
                pros: ['时间复杂度优秀O(n)', '一次遍历即可完成', '效率高', 'LeetCode最优解'],
                cons: ['需要额外空间', '空间复杂度O(n)', '使用了额外的哈希表'],
                difficulty: 2,
                authorId: null, // No author
            }),
        });

        console.log('Adding solution 3: Two Pointers (for sorted array)');
        const solution3Response = await fetch('http://localhost:3000/api/interview-solutions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                questionId: parseInt(questionId),
                title: '双指针解法（排序版本）',
                content: '如果数组已经排序或者我们可以先排序，可以使用双指针从数组两端向中间移动来找到目标和。注意：这种方法改变了原始索引，需要额外处理。',
                approach: '先排序数组（记住原始索引），然后用双指针从两端向中间搜索。',
                timeComplexity: 'O(n log n)',
                spaceComplexity: 'O(n)',
                codeExample: `function twoSum(nums, target) {
    // 创建包含值和原始索引的数组
    const indexedNums = nums.map((num, index) => ({
        value: num,
        index: index
    }));
    
    // 按值排序
    indexedNums.sort((a, b) => a.value - b.value);
    
    let left = 0;
    let right = indexedNums.length - 1;
    
    while (left < right) {
        const sum = indexedNums[left].value + indexedNums[right].value;
        
        if (sum === target) {
            return [indexedNums[left].index, indexedNums[right].index];
        } else if (sum < target) {
            left++;
        } else {
            right--;
        }
    }
    
    return [];
}`,
                language: 'javascript',
                pros: ['双指针技巧经典应用', '逻辑清晰', '空间利用率相对较好'],
                cons: ['需要排序，时间复杂度O(nlogn)', '需要额外空间保存原始索引', '不如哈希表解法高效'],
                difficulty: 3,
                authorId: null, // No author
            }),
        });

        // Add some comments
        console.log('Adding comments...');
        await fetch('http://localhost:3000/api/interview-comments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                questionId: parseInt(questionId),
                content: '这道题是LeetCode第1题，也是很多人刷题的开始！哈希表解法确实是最优的。',
                authorId: null, // No author
                authorName: 'Alice Chen',
                authorEmail: 'alice@example.com',
                isPublic: true,
            }),
        });

        await fetch('http://localhost:3000/api/interview-comments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                questionId: parseInt(questionId),
                content: '建议大家先尝试暴力解法，然后再学习哈希表的优化思路，这样理解会更深刻。',
                authorName: 'Bob Wang',
                authorEmail: 'bob@example.com',
                isPublic: true,
            }),
        });

        // Add a user note
        console.log('Adding user note...');
        await fetch('http://localhost:3000/api/interview-notes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                questionId: parseInt(questionId),
                userId: 1, // This needs to be a valid user, but for now just use 1
                content: '这道题我已经完全掌握了！\n\n关键点：\n1. 哈希表的key是数值，value是索引\n2. 要在添加到哈希表之前就检查complement\n3. 时间复杂度O(n)，空间复杂度O(n)\n\n面试中一定要提到暴力解法，然后展示优化思路。',
                tags: ['已掌握', 'LeetCode', '哈希表', '经典题目'],
                importance: 5,
                mastery: 5,
            }),
        });

        console.log('✅ Test data created successfully!');
        console.log(`🌐 Visit: http://localhost:3000/interview/${questionId}`);
        console.log('You can now test the multi-solution functionality!');

    } catch (error) {
        console.error('❌ Error:', error);
    }
}

testMultiSolution();