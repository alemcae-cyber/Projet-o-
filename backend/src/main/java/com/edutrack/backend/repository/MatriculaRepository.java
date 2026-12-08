package com.edutrack.backend.repository;

import com.edutrack.backend.model.Matricula;
import com.edutrack.backend.model.StatusMatricula;

import java.util.List;
import java.util.Optional;

public interface MatriculaRepository {

    Matricula save(Matricula matricula);

    Optional<Matricula> findById(Long id);

    List<Matricula> findAll();

    boolean existsByAlunoIdAndTurmaIdAndStatus(Long alunoId, Long turmaId, StatusMatricula status);

    long countByTurmaIdAndStatus(Long turmaId, StatusMatricula status);

    boolean existsByAlunoId(Long alunoId);

    boolean existsByTurmaId(Long turmaId);
}
