package tcc.sistema_estetica.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import tcc.sistema_estetica.Models.Estoque;

public interface EstoqueRepository extends JpaRepository<Estoque, Long> {

    List<Estoque> findByProdutoIdProduto(Long idProduto);

    List<Estoque> findByProdutoIdProdutoOrderByDataValidadeAsc(Long idProduto);
}