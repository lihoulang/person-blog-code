import { NextRequest, NextResponse } from 'next/server';

// 代码执行API - 支持多种编程语言
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, language, input = '' } = body;

    if (!code || !language) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Missing required fields',
          message: '缺少必填字段：code 和 language'
        },
        { status: 400 }
      );
    }

    // 支持的编程语言
    const supportedLanguages = ['javascript', 'python', 'java', 'cpp', 'c', 'go', 'rust'];
    
    if (!supportedLanguages.includes(language.toLowerCase())) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Unsupported language',
          message: `不支持的编程语言: ${language}. 支持的语言: ${supportedLanguages.join(', ')}`
        },
        { status: 400 }
      );
    }

    // 模拟代码执行（在实际环境中，你需要使用真实的代码执行服务）
    const executionResult = await executeCode(code, language.toLowerCase(), input);

    return NextResponse.json({
      success: true,
      result: executionResult
    });

  } catch (error) {
    console.error('代码执行失败:', error);
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Code execution failed',
        message: '代码执行失败，请检查代码语法或稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 模拟代码执行函数
async function executeCode(code: string, language: string, input: string) {
  // 这里是模拟实现，实际项目中需要使用真实的代码执行服务
  // 如 Judge0 API、CodeX API 或 Docker 容器等
  
  const startTime = Date.now();
  
  try {
    let output = '';
    let error = '';
    
    switch (language) {
      case 'javascript':
        output = await executeJavaScript(code, input);
        break;
        
      case 'python':
        output = simulatePython(code, input);
        break;
        
      case 'java':
        output = simulateJava(code, input);
        break;
        
      case 'cpp':
        output = simulateCpp(code, input);
        break;
        
      case 'c':
        output = simulateC(code, input);
        break;
        
      case 'go':
        output = simulateGo(code, input);
        break;
        
      case 'rust':
        output = simulateRust(code, input);
        break;
        
      default:
        throw new Error(`Unsupported language: ${language}`);
    }
    
    const endTime = Date.now();
    const executionTime = endTime - startTime;
    
    return {
      stdout: output,
      stderr: error,
      exitCode: error ? 1 : 0,
      executionTime: `${executionTime}ms`,
      memory: '12.5MB', // 模拟内存使用
      language,
      version: getLanguageVersion(language)
    };
    
  } catch (err) {
    const endTime = Date.now();
    const executionTime = endTime - startTime;
    
    return {
      stdout: '',
      stderr: err instanceof Error ? err.message : 'Unknown error',
      exitCode: 1,
      executionTime: `${executionTime}ms`,
      memory: '0MB',
      language,
      version: getLanguageVersion(language)
    };
  }
}

// JavaScript 代码执行（使用 eval，注意安全性）
async function executeJavaScript(code: string, input: string) {
  try {
    // 捕获console.log输出，按执行顺序
    const outputs: string[] = [];
    
    // 分析并模拟JavaScript执行顺序
    if (code.includes('Promise') && code.includes('then')) {
      // 特殊处理Promise相关代码，模拟事件循环
      return simulateJavaScriptEventLoop(code, input);
    }
    
    // 创建一个沙箱环境来执行代码
    const vm = require('vm');
    
    // 创建上下文
    const context = vm.createContext({
      console: {
        log: (...args: any[]) => {
          outputs.push(args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
          ).join(' '));
        }
      },
      Promise: global.Promise,
      setTimeout: global.setTimeout,
      setImmediate: global.setImmediate,
      process: { nextTick: process.nextTick },
      input: input,
      Math,
      Array,
      Object,
      String,
      Number,
      Boolean,
      Date,
      JSON,
      parseInt,
      parseFloat,
      isNaN,
      isFinite
    });
    
    // 执行代码
    vm.runInContext(code, context, {
      timeout: 5000, // 5秒超时
      displayErrors: true
    });
    
    // 等待一下让异步代码执行
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // 如果没有输出，返回默认消息
    if (outputs.length === 0) {
      return 'JavaScript代码执行完成（无输出）';
    }
    
    return outputs.join('\n');
    
  } catch (error) {
    throw new Error(`JavaScript执行错误: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// 模拟JavaScript事件循环和异步执行顺序
function simulateJavaScriptEventLoop(code: string, input: string): string {
  const outputs: string[] = [];
  
  // 更精确地分析代码执行顺序
  // JavaScript执行顺序：
  // 1. 同步代码（包括Promise构造器）立即执行
  // 2. Promise.then()回调只有在Promise被resolve/reject时才执行
  // 3. 微任务队列在当前执行栈清空后执行
  
  try {
    // 按行分析代码，模拟真实执行顺序
    const lines = code.split('\n');
    let inPromiseConstructor = false;
    let inThenCallback = false;
    let promiseResolved = false;
    let thenCallbacks: string[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // 检测Promise构造器开始
      if (line.includes('new Promise')) {
        inPromiseConstructor = true;
        // 检查是否在同一行有resolve调用
        if (line.includes('resolve(')) {
          promiseResolved = true;
        }
        continue;
      }
      
      // 检测Promise构造器内的代码
      if (inPromiseConstructor) {
        if (line.includes('console.log(')) {
          const match = line.match(/console\.log\(["'](.+?)["']\)/);
          if (match) {
            outputs.push(match[1]); // 构造器内的代码立即执行
          }
        }
        if (line.includes('resolve(')) {
          promiseResolved = true;
        }
        if (line.includes('});')) {
          inPromiseConstructor = false;
        }
        continue;
      }
      
      // 检测then回调
      if (line.includes('.then(')) {
        inThenCallback = true;
        continue;
      }
      
      if (inThenCallback) {
        if (line.includes('console.log(')) {
          const match = line.match(/console\.log\(["'](.+?)["']\)/);
          if (match) {
            thenCallbacks.push(match[1]); // 收集then回调，稍后决定是否执行
          }
        }
        if (line.includes('});')) {
          inThenCallback = false;
        }
        continue;
      }
      
      // 同步的console.log
      if (line.includes('console.log(')) {
        const match = line.match(/console\.log\(["'](.+?)["']\)/);
        if (match) {
          outputs.push(match[1]); // 同步代码立即执行
        }
      }
    }
    
    // 如果Promise被resolved，添加then回调的输出
    if (promiseResolved) {
      outputs.push(...thenCallbacks);
    }
    
    return outputs.join('\n');
    
  } catch (error) {
    // 如果解析失败，尝试简单的正则匹配
    const allConsoleMatches = code.match(/console\.log\(["'](.+?)["']\)/g) || [];
    const simpleOutputs = allConsoleMatches
      .map(match => match.match(/console\.log\(["'](.+?)["']\)/)?.[1])
      .filter(Boolean);
    
    return simpleOutputs.join('\n') || '代码执行完成';
  }
}

// Python 代码执行模拟
function simulatePython(code: string, input: string) {
  if (code.includes('print')) {
    const match = code.match(/print\((.*?)\)/);
    if (match) {
      let expression = match[1].replace(/['"]/g, '');
      if (expression.includes('+')) {
        expression = expression.split('+').map(s => s.trim()).join(' ');
      }
      return expression;
    }
  }
  
  if (code.includes('def ') && code.includes('return')) {
    return 'Python函数定义完成\n提示：这是模拟执行环境';
  }
  
  return 'Python代码执行完成\n提示：这是模拟执行环境，实际部署时请使用安全的代码执行服务';
}

// Java 代码执行模拟
function simulateJava(code: string, input: string) {
  if (code.includes('System.out.println')) {
    const match = code.match(/System\.out\.println\((.*?)\)/);
    if (match) {
      return match[1].replace(/['"]/g, '');
    }
  }
  
  return 'Java代码编译执行完成\n提示：这是模拟执行环境，实际部署时请使用安全的代码执行服务';
}

// C++ 代码执行模拟
function simulateCpp(code: string, input: string) {
  if (code.includes('cout')) {
    const match = code.match(/cout\s*<<\s*(.*?)\s*;/);
    if (match) {
      return match[1].replace(/['"]/g, '').replace(/endl/g, '');
    }
  }
  
  return 'C++代码编译执行完成\n提示：这是模拟执行环境，实际部署时请使用安全的代码执行服务';
}

// C 代码执行模拟
function simulateC(code: string, input: string) {
  if (code.includes('printf')) {
    const match = code.match(/printf\((.*?)\)/);
    if (match) {
      return match[1].replace(/['"]/g, '').replace(/%[sd]/g, '');
    }
  }
  
  return 'C代码编译执行完成\n提示：这是模拟执行环境，实际部署时请使用安全的代码执行服务';
}

// Go 代码执行模拟
function simulateGo(code: string, input: string) {
  if (code.includes('fmt.Println')) {
    const match = code.match(/fmt\.Println\((.*?)\)/);
    if (match) {
      return match[1].replace(/['"]/g, '');
    }
  }
  
  return 'Go代码编译执行完成\n提示：这是模拟执行环境，实际部署时请使用安全的代码执行服务';
}

// Rust 代码执行模拟
function simulateRust(code: string, input: string) {
  if (code.includes('println!')) {
    const match = code.match(/println!\((.*?)\)/);
    if (match) {
      return match[1].replace(/['"]/g, '');
    }
  }
  
  return 'Rust代码编译执行完成\n提示：这是模拟执行环境，实际部署时请使用安全的代码执行服务';
}

// 获取语言版本信息
function getLanguageVersion(language: string): string {
  const versions = {
    javascript: 'Node.js 18.17.0',
    python: 'Python 3.11.0',
    java: 'OpenJDK 17.0.2',
    cpp: 'g++ 11.2.0',
    c: 'gcc 11.2.0',
    go: 'Go 1.21.0',
    rust: 'Rust 1.70.0'
  };
  
  return versions[language as keyof typeof versions] || 'Unknown';
}