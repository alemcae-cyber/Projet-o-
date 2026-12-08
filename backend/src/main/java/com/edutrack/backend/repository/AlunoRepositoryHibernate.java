package com.edutrack.backend.repository;

import com.edutrack.backend.model.Aluno;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class AlunoRepositoryHibernate implements AlunoRepository {

    @PersistenceContext
    private EntityManager em;

    @Override
    public Aluno save(Aluno aluno) {
        if (aluno.getId() == null) {
            em.persist(aluno);   // INSERT: o banco gera o id
            return aluno;
        }
        return em.merge(aluno);  // UPDATE
    }

    @Override
    public Optional<Aluno> findById(Long id) {
        return Optional.ofNullable(em.find(Aluno.class, id));
    }

    @Override
    public List<Aluno> findAll() {
        return em.createQuery("select a from Aluno a", Aluno.class).getResultList();
    }

    @Override
    public void delete(Aluno aluno) {
        em.remove(em.contains(aluno) ? aluno : em.merge(aluno));
    }

    @Override
    public boolean existsByNumeroMatricula(String numeroMatricula) {
        Long total = em.createQuery(
                        "select count(a) from Aluno a where a.numeroMatricula = :numero", Long.class)
                .setParameter("numero", numeroMatricula)
                .getSingleResult();
        return total > 0;
    }
}
