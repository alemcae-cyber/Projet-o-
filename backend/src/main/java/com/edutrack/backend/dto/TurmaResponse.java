package com.edutrack.backend.dto;

import com.edutrack.backend.model.Turma;

public record TurmaResponse(Long id, String nome, int capacidade, long vagasDisponiveis) {

    public static TurmaResponse de(Turma t, long vagasDisponiveis) {
        return new TurmaResponse(t.getId(), t.getNome(), t.getCapacidade(), vagasDisponiveis);
    }
}