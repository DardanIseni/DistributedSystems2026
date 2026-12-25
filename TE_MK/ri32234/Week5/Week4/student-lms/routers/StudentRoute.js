const express=require('express');
const router=express.Router();
const StudentService=require('.../services/studentservices');

//GetAllStudents
router.get('/students',async (req,res)=>{
    const students=StudentService.getAllStudents(req.params.Id);
    res.json(students);
})
//GetStudentBYId
router.get("/student/:id",async(req,res)=>{
    const student=StudentService.getStudent(req.body);
})
//POSTStudent
router.post('/student',async(req,res)=>{
    const student=StudentService.createStudent();
    res.json(student);
})
module.exports=router;
