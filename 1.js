 const taskQueue = [task1,task2,task3]
 const promise = new Promise((resove, reject)=>{

 })

 task1.then(res=>{
    task2.then(res2=>{
        task3.then(res3=>{

        })
    })
 })

 class TaskQueue{
    run(){
        console.log("run")
    }
 }

 