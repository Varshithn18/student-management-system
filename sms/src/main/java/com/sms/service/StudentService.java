package com.sms.service;

import com.sms.entity.Student;
import com.sms.repository.StudentRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student addStudent(Student s) {
        return studentRepository.save(s);
    }

    public Student updateStudent(Long id, Student s) {
        Student st = studentRepository.findById(id).orElse(null);
        st.setName(s.getName());
        st.setAge(s.getAge());
        st.setCity(s.getCity());
        return studentRepository.save(st);
    }

    public void deleteStudent(Long id) {
        studentRepository.deleteById(id);
    }
}
