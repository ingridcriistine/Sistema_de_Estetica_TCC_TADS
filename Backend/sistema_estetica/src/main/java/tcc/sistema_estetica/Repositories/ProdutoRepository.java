package tcc.sistema_estetica.Repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import tcc.sistema_estetica.Models.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    Optional<Produto> findByNomeIgnoreCase(String nome);

}