package com.edutrack.backend.service;

import com.edutrack.backend.exception.RecursoNaoEncontradoException;
import com.edutrack.backend.exception.RegraNegocioException;
import com.edutrack.backend.model.Aluno;
import com.edutrack.backend.repository.AlunoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AlunoService {

    private final AlunoRepository alunoRepository;

    public AlunoService(AlunoRepository alunoRepository) {
        this.alunoRepository = alunoRepository;
    }

    // Regra 5: o número de matrícula do aluno não pode repetir
    @Transactional
    public Aluno cadastrar(Aluno aluno) {
        if (alunoRepository.existsByNumeroMatricula(aluno.getNumeroMatricula())) {
            throw new RegraNegocioException(
                    "Já existe um aluno com o número de matrícula " + aluno.getNumeroMatricula());
        }
        return alunoRepository.save(aluno);
    }

    @Transactional(readOnly = true)
    public Aluno buscarPorId(Long id) {
        return alunoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Aluno não encontrado com id " + id));
    }

    @Transactional(readOnly = true)
    public List<Aluno> listar() {
        return alunoRepository.findAll();
    }

    @Transactional
    public Aluno inativar(Long id) {
        Aluno aluno = buscarPorId(id);
        aluno.setAtivo(false);
        return alunoRepository.save(aluno);
    }
}
