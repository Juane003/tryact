const fs = require("fs");

const regex =
  /import(?:[\s.*]([\w*{}\n\r\t, ]+)[\s*]from)?[\s*](?:["'](.*[\w]+)["'])?/gm;

const tsOutput = "./dist";

const parseImportStatements = (file) => {
  const content = fs.readFileSync(file, "utf8");
  const importStatements = content.match(regex);

  if (importStatements) {
    return {
      path: file,
      imports: importStatements
        .map((statement) => {
          const importPath = statement.match(regex).at(0);
          if (!importPath) return null;

          const fixedPath = importPath.split('"').at(1);

          return importPath.split(fixedPath)[0] + fixedPath + ".js";
        })
        .filter(Boolean),
    };
  }

  return {
    path: file,
    imports: [],
  };
};

const getAllFiles = (dir) => {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filename = `${dir}/${file}`;
    if (fs.statSync(filename).isDirectory()) {
      getAllFiles(filename);
    } else {
      const { path, imports } = parseImportStatements(filename);

      console.log({ path, imports });

      let content = fs.readFileSync(path, "utf8");

      for (const importPath of imports) {
        const importsToReplace = content.match(importPath.split(".js")[0]);

        if (importsToReplace) {
          content = content.replace(importsToReplace[0], importPath);
        }
      }

      fs.writeFileSync(path, content);
    }
  }
};

getAllFiles(tsOutput);
