package com.edutrack.backend.dto;

import com.edutrack.backend.model.Matricula;

public record MatriculaResponse(Long id, Long alunoId, Long turmaId, String status) {

    public static MatriculaResponse de(Matricula m) {
        return new MatriculaResponse(
                m.getId(),
                m.getAluno().getId(),
                m.getTurma().getId(),
                m.getStatus().name());
    }
}