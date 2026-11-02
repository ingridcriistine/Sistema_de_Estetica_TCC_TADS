package tcc.sistema_estetica.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import tcc.sistema_estetica.Models.Servico;

public interface ServicoRepository extends JpaRepository<Servico, Long> {

    Optional<Servico> findByNomeIgnoreCase(String nome);

    List<Servico> findAllByOrderByIdServicoAsc();

}