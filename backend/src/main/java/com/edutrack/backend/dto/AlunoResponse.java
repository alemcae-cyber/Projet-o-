package com.edutrack.backend.dto;

import com.edutrack.backend.model.Aluno;

public record AlunoResponse(Long id, String nome, String numeroMatricula, boolean ativo) {

    public static AlunoResponse de(Aluno a) {
        return new AlunoResponse(a.getId(), a.getNome(), a.getNumeroMatricula(), a.isAtivo());
    }
}