package com.edutrack.backend.controller;

import com.edutrack.backend.dto.AlunoResponse;
import com.edutrack.backend.dto.NovoAlunoRequest;
import com.edutrack.backend.model.Aluno;
import com.edutrack.backend.service.AlunoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alunos")
public class AlunoController {

    private final AlunoService alunoService;

    public AlunoController(AlunoService alunoService) {
        this.alunoService = alunoService;
    }

    // 201 criado | 400 dados faltando | 409 número de matrícula repetido
    @PostMapping
    public ResponseEntity<AlunoResponse> cadastrar(@RequestBody NovoAlunoRequest req) {
        if (req == null
                || req.nome() == null || req.nome().isBlank()
                || req.numeroMatricula() == null || req.numeroMatricula().isBlank()) {
            throw new IllegalArgumentException("nome e numeroMatricula são obrigatórios");
        }
        Aluno aluno = alunoService.cadastrar(new Aluno(req.nome(), req.numeroMatricula()));
        return ResponseEntity.status(HttpStatus.CREATED).body(AlunoResponse.de(aluno));
    }

    @GetMapping
    public List<AlunoResponse> listar() {
        return alunoService.listar().stream().map(AlunoResponse::de).toList();
    }

    // 200 | 404
    @GetMapping("/{id}")
    public AlunoResponse buscar(@PathVariable Long id) {
        return AlunoResponse.de(alunoService.buscarPorId(id));
    }

    // DELETE inativa o aluno (o AlunoService não apaga, só inativa). 200 | 404
    @DeleteMapping("/{id}")
    public AlunoResponse remover(@PathVariable Long id) {
        return AlunoResponse.de(alunoService.inativar(id));
    }
}