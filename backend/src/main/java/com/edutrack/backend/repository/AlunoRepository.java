package com.edutrack.backend.repository;

import com.edutrack.backend.model.Aluno;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlunoRepository extends JpaRepository<Aluno, Long> {

    boolean existsByNumeroMatricula(String numeroMatricula);
}
