package com.edutrack.backend.service;

import com.edutrack.backend.exception.RecursoNaoEncontradoException;
import com.edutrack.backend.exception.RegraNegocioException;
import com.edutrack.backend.model.Aluno;
import com.edutrack.backend.model.Matricula;
import com.edutrack.backend.model.StatusMatricula;
import com.edutrack.backend.model.Turma;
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
class MatriculaServiceTest {

    @Autowired
    private MatriculaService matriculaService;

    @Autowired
    private AlunoService alunoService;

    @Autowired
    private TurmaService turmaService;

    private Aluno novoAluno(String nome, String numeroMatricula) {
        return alunoService.cadastrar(new Aluno(nome, numeroMatricula));
    }

    private Turma novaTurma(String nome, int capacidade) {
        return turmaService.cadastrar(new Turma(nome, capacidade));
    }

    @Test
    @DisplayName("Matrícula válida")
    void matriculaValida() {
        Aluno aluno = novoAluno("Maria Silva", "3001");
        Turma turma = novaTurma("5º Ano A", 2);

        Matricula matricula = matriculaService.matricular(aluno.getId(), turma.getId());

        assertNotNull(matricula.getId());
        assertEquals(StatusMatricula.ATIVA, matricula.getStatus());
        assertEquals(1L, turmaService.vagasDisponiveis(turma.getId()));
    }

    @Test
    @DisplayName("Regra 1: aluno não pode se matricular duas vezes na mesma turma")
    void naoPermiteMatriculaDuplicada() {
        Aluno aluno = novoAluno("Maria Silva", "3002");
        Turma turma = novaTurma("5º Ano B", 5);
        matriculaService.matricular(aluno.getId(), turma.getId());

        RegraNegocioException erro = assertThrows(RegraNegocioException.class,
                () -> matriculaService.matricular(aluno.getId(), turma.getId()));

        assertTrue(erro.getMessage().contains("já está matriculado"));
    }

    @Test
    @DisplayName("Regra 2: turma lotada não aceita matrícula")
    void turmaLotadaNaoAceitaMatricula() {
        Aluno primeiro = novoAluno("Maria Silva", "3003");
        Aluno segundo = novoAluno("João Souza", "3004");
        Turma turma = novaTurma("6º Ano A", 1);
        matriculaService.matricular(primeiro.getId(), turma.getId());

        RegraNegocioException erro = assertThrows(RegraNegocioException.class,
                () -> matriculaService.matricular(segundo.getId(), turma.getId()));

        assertTrue(erro.getMessage().contains("lotada"));
    }

    @Test
    @DisplayName("Regra 3: aluno inativo não pode se matricular")
    void alunoInativoNaoPodeSeMatricular() {
        Aluno aluno = novoAluno("Maria Silva", "3005");
        Turma turma = novaTurma("6º Ano B", 5);
        alunoService.inativar(aluno.getId());

        RegraNegocioException erro = assertThrows(RegraNegocioException.class,
                () -> matriculaService.matricular(aluno.getId(), turma.getId()));

        assertTrue(erro.getMessage().contains("inativo"));
    }

    @Test
    @DisplayName("Regra 4: cancelar matrícula libera a vaga na turma")
    void cancelarMatriculaLiberaVaga() {
        Aluno primeiro = novoAluno("Maria Silva", "3006");
        Aluno segundo = novoAluno("João Souza", "3007");
        Turma turma = novaTurma("7º Ano A", 1);

        Matricula matricula = matriculaService.matricular(primeiro.getId(), turma.getId());
        assertEquals(0L, turmaService.vagasDisponiveis(turma.getId()));

        matriculaService.cancelar(matricula.getId());
        assertEquals(1L, turmaService.vagasDisponiveis(turma.getId()));

        // a vaga liberada pode ser ocupada por outro aluno
        matriculaService.matricular(segundo.getId(), turma.getId());
        assertEquals(0L, turmaService.vagasDisponiveis(turma.getId()));
    }

    @Test
    @DisplayName("Exceção: matricular aluno inexistente")
    void matricularAlunoInexistenteLancaExcecao() {
        Turma turma = novaTurma("7º Ano B", 5);

        assertThrows(RecursoNaoEncontradoException.class,
                () -> matriculaService.matricular(9999L, turma.getId()));
    }
}
