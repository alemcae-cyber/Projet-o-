package com.edutrack.backend.repository;

import com.edutrack.backend.model.Aluno;

import java.util.List;
import java.util.Optional;

public interface AlunoRepository {

    Aluno save(Aluno aluno);

    Optional<Aluno> findById(Long id);

    List<Aluno> findAll();

    void delete(Aluno aluno);

    boolean existsByNumeroMatricula(String numeroMatricula);
}
