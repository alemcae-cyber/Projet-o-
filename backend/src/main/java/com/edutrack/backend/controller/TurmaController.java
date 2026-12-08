package com.edutrack.backend.controller;

import com.edutrack.backend.dto.NovaTurmaRequest;
import com.edutrack.backend.dto.TurmaResponse;
import com.edutrack.backend.model.Turma;
import com.edutrack.backend.service.TurmaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/turmas")
public class TurmaController {

    private final TurmaService turmaService;

    public TurmaController(TurmaService turmaService) {
        this.turmaService = turmaService;
    }

    // 201 criado | 400 dados faltando | 409 capacidade inválida
    @PostMapping
    public ResponseEntity<TurmaResponse> cadastrar(@RequestBody NovaTurmaRequest req) {
        if (req == null || req.nome() == null || req.nome().isBlank() || req.capacidade() == null) {
            throw new IllegalArgumentException("nome e capacidade são obrigatórios");
        }
        Turma turma = turmaService.cadastrar(new Turma(req.nome(), req.capacidade()));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(TurmaResponse.de(turma, turmaService.vagasDisponiveis(turma.getId())));
    }

    @GetMapping
    public List<TurmaResponse> listar() {
        return turmaService.listar().stream()
                .map(t -> TurmaResponse.de(t, turmaService.vagasDisponiveis(t.getId())))
                .toList();
    }

    // só turmas com pelo menos 1 vaga livre
    @GetMapping("/disponiveis")
    public List<TurmaResponse> disponiveis() {
        return turmaService.listar().stream()
                .map(t -> TurmaResponse.de(t, turmaService.vagasDisponiveis(t.getId())))
                .filter(t -> t.vagasDisponiveis() > 0)
                .toList();
    }

    // 200 | 404
    @GetMapping("/{id}")
    public TurmaResponse buscar(@PathVariable Long id) {
        Turma turma = turmaService.buscarPorId(id);
        return TurmaResponse.de(turma, turmaService.vagasDisponiveis(id));
    }

    // 204 removida | 404 não existe
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        turmaService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}