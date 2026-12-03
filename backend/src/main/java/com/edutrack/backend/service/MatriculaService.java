package com.edutrack.backend.service;

import com.edutrack.backend.exception.RecursoNaoEncontradoException;
import com.edutrack.backend.exception.RegraNegocioException;
import com.edutrack.backend.model.Aluno;
import com.edutrack.backend.model.Matricula;
import com.edutrack.backend.model.StatusMatricula;
import com.edutrack.backend.model.Turma;
import com.edutrack.backend.repository.AlunoRepository;
import com.edutrack.backend.repository.MatriculaRepository;
import com.edutrack.backend.repository.TurmaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MatriculaService {

    private final MatriculaRepository matriculaRepository;
    private final AlunoRepository alunoRepository;
    private final TurmaRepository turmaRepository;

    public MatriculaService(MatriculaRepository matriculaRepository,
                            AlunoRepository alunoRepository,
                            TurmaRepository turmaRepository) {
        this.matriculaRepository = matriculaRepository;
        this.alunoRepository = alunoRepository;
        this.turmaRepository = turmaRepository;
    }

    @Transactional
    public Matricula matricular(Long alunoId, Long turmaId) {
        Aluno aluno = alunoRepository.findById(alunoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Aluno não encontrado com id " + alunoId));
        Turma turma = turmaRepository.findById(turmaId)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Turma não encontrada com id " + turmaId));

        // Regra 3: aluno inativo não pode se matricular
        if (!aluno.isAtivo()) {
            throw new RegraNegocioException("Aluno inativo não pode se matricular");
        }

        // Regra 1: aluno não pode se matricular duas vezes na mesma turma
        if (matriculaRepository.existsByAlunoIdAndTurmaIdAndStatus(
                alunoId, turmaId, StatusMatricula.ATIVA)) {
            throw new RegraNegocioException("Aluno já está matriculado nesta turma");
        }

        // Regra 2: turma lotada não aceita matrícula
        long ocupadas = matriculaRepository.countByTurmaIdAndStatus(turmaId, StatusMatricula.ATIVA);
        if (ocupadas >= turma.getCapacidade()) {
            throw new RegraNegocioException("Turma lotada, não há vagas disponíveis");
        }

        return matriculaRepository.save(new Matricula(aluno, turma));
    }

    // Regra 4: cancelar a matrícula libera a vaga na turma
    // (as vagas são calculadas só com matrículas ATIVAS, então cancelar libera a vaga)
    @Transactional
    public Matricula cancelar(Long matriculaId) {
        Matricula matricula = buscarPorId(matriculaId);
        if (matricula.getStatus() == StatusMatricula.CANCELADA) {
            throw new RegraNegocioException("Esta matrícula já está cancelada");
        }
        matricula.setStatus(StatusMatricula.CANCELADA);
        return matriculaRepository.save(matricula);
    }

    @Transactional(readOnly = true)
    public Matricula buscarPorId(Long id) {
        return matriculaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Matrícula não encontrada com id " + id));
    }

    @Transactional(readOnly = true)
    public List<Matricula> listar() {
        return matriculaRepository.findAll();
    }
}
