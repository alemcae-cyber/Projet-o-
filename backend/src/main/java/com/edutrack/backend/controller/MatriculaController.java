package com.edutrack.backend.controller;

import com.edutrack.backend.dto.MatriculaResponse;
import com.edutrack.backend.dto.NovaMatriculaRequest;
import com.edutrack.backend.model.Matricula;
import com.edutrack.backend.service.MatriculaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matriculas")
public class MatriculaController {

    private final MatriculaService matriculaService;

    public MatriculaController(MatriculaService matriculaService) {
        this.matriculaService = matriculaService;
    }

    // 201 criado | 404 aluno/turma não existe | 409 regra de negócio | 400 corpo inválido
    @PostMapping
    public ResponseEntity<MatriculaResponse> matricular(@RequestBody NovaMatriculaRequest req) {
        if (req == null || req.alunoId() == null || req.turmaId() == null) {
            throw new IllegalArgumentException("alunoId e turmaId são obrigatórios");
        }
        Matricula m = matriculaService.matricular(req.alunoId(), req.turmaId());
        return ResponseEntity.status(HttpStatus.CREATED).body(MatriculaResponse.de(m));
    }

    // 200 cancelada | 404 não existe | 409 já cancelada
    @PostMapping("/{id}/cancelamento")
    public MatriculaResponse cancelar(@PathVariable Long id) {
        return MatriculaResponse.de(matriculaService.cancelar(id));
    }

    @GetMapping
    public List<MatriculaResponse> listar() {
        return matriculaService.listar().stream().map(MatriculaResponse::de).toList();
    }

    @GetMapping("/{id}")
    public MatriculaResponse buscar(@PathVariable Long id) {
        return MatriculaResponse.de(matriculaService.buscarPorId(id));
    }
}