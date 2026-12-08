package com.edutrack.backend.repository;

import com.edutrack.backend.model.Turma;

import java.util.List;
import java.util.Optional;

public interface TurmaRepository {

    Turma save(Turma turma);

    Optional<Turma> findById(Long id);

    List<Turma> findAll();

    void delete(Turma turma);
}
