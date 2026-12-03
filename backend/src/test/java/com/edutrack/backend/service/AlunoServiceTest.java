package com.edutrack.backend.service;

import com.edutrack.backend.exception.RecursoNaoEncontradoException;
import com.edutrack.backend.exception.RegraNegocioException;
import com.edutrack.backend.model.Aluno;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@Transactional
class AlunoServiceTest {

    @Autowired
    private AlunoService alunoService;

    @Test
    @DisplayName("Cadastrar aluno e buscar por ID")
    void cadastrarEBuscarPorId() {
        Aluno salvo = alunoService.cadastrar(new Aluno("Maria Silva", "2026001"));

        assertNotNull(salvo.getId());

        Aluno encontrado = alunoService.buscarPorId(salvo.getId());
        assertEquals("Maria Silva", encontrado.getNome());
        assertEquals("2026001", encontrado.getNumeroMatricula());
        assertTrue(encontrado.isAtivo());
    }

    @Test
    @DisplayName("Regra 5: número de matrícula do aluno não pode repetir")
    void naoPermiteNumeroMatriculaRepetido() {
        alunoService.cadastrar(new Aluno("Maria Silva", "2026002"));

        RegraNegocioException erro = assertThrows(RegraNegocioException.class,
                () -> alunoService.cadastrar(new Aluno("João Souza", "2026002")));

        assertTrue(erro.getMessage().contains("2026002"));
    }

    @Test
    @DisplayName("Exceção: buscar aluno com ID inexistente")
    void buscarAlunoInexistenteLancaExcecao() {
        assertThrows(RecursoNaoEncontradoException.class,
                () -> alunoService.buscarPorId(9999L));
    }
}
