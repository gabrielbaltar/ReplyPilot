import React from "react";

export const SettingsPage: React.FC = () => {
  return (
    <div>
      <h2 style={{ margin: 0 }}>Settings</h2>
      <div className="subtle" style={{ marginBottom: 12 }}>Organização, usuários, permissões</div>

      <div className="card">
        <div className="subtle">Usuários</div>
        <table className="table" style={{ marginTop: 8 }}>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>Papel</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Laura</td>
              <td>laura@clinica.com</td>
              <td><span className="badge muted">Owner</span></td>
            </tr>
            <tr>
              <td>Diego</td>
              <td>diego@clinica.com</td>
              <td><span className="badge muted">Admin</span></td>
            </tr>
          </tbody>
        </table>
        <button className="button" style={{ marginTop: 10 }}>Convidar usuário</button>
      </div>
    </div>
  );
};
