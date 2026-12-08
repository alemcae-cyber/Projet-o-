package com.edutrack.backend.service;

import com.edutrack.backend.exception.RecursoNaoEncontradoException;
import com.edutrack.backend.exception.RegraNegocioException;
import com.edutrack.backend.model.StatusMatricula;
import com.edutrack.backend.model.Turma;
import com.edutrack.backend.repository.MatriculaRepository;
import com.edutrack.backend.repository.TurmaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TurmaService {

    private final TurmaRepository turmaRepository;
    private final MatriculaRepository matriculaRepository;

    public TurmaService(TurmaRepository turmaRepository, MatriculaRepository matriculaRepository) {
        this.turmaRepository = turmaRepository;
        this.matriculaRepository = matriculaRepository;
    }

    @Transactional
    public Turma cadastrar(Turma turma) {
        if (turma.getCapacidade() <= 0) {
            throw new RegraNegocioException("A capacidade da turma deve ser maior que zero");
        }
        return turmaRepository.save(turma);
    }

    @Transactional(readOnly = true)
    public Turma buscarPorId(Long id) {
        return turmaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Turma não encontrada com id " + id));
    }

    @Transactional(readOnly = true)
    public List<Turma> listar() {
        return turmaRepository.findAll();
    }

    @Transactional(readOnly = true)
    public long vagasDisponiveis(Long turmaId) {
        Turma turma = buscarPorId(turmaId);
        long ocupadas = matriculaRepository.countByTurmaIdAndStatus(turmaId, StatusMatricula.ATIVA);
        return turma.getCapacidade() - ocupadas;
    }
    
    @Transactional
    public void excluir(Long id) {
        buscarPorId(id); // lança 404 se não existir
        turmaRepository.deleteById(id);
    }
}
