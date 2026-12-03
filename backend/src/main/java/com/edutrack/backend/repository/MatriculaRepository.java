package com.edutrack.backend.repository;

import com.edutrack.backend.model.Matricula;
import com.edutrack.backend.model.StatusMatricula;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MatriculaRepository extends JpaRepository<Matricula, Long> {

    boolean existsByAlunoIdAndTurmaIdAndStatus(Long alunoId, Long turmaId, StatusMatricula status);

    long countByTurmaIdAndStatus(Long turmaId, StatusMatricula status);
}
