export function groupSkills(rawSkills: any, language: string) {
  const isEn = language === 'English';
  
  let skills: string[] = [];
  if (Array.isArray(rawSkills)) {
    skills = rawSkills.filter((c: any) => typeof c === 'string');
  } else if (typeof rawSkills === 'string') {
    skills = rawSkills.split(',').map((c: string) => c.trim());
  }

  const definedGroups = [
    [isEn ? 'Languages' : 'Linguagens', ['TypeScript', 'JavaScript', 'Python', 'Dart', 'SQL', 'Solidity', 'PHP', 'C++', 'Java', 'Go', 'Rust', 'Ruby', 'C#', 'Swift', 'Kotlin']],
    [isEn ? 'Databases' : 'Bancos de Dados', ['PostgreSQL', 'MongoDB', 'Redis', 'MySQL', 'Oracle', 'SQL Server', 'Cassandra', 'DynamoDB', 'SQLite', 'MariaDB', 'Firebase Realtime Database', 'Firestore']],
    [isEn ? 'Backend' : 'Backend', ['Node.js', 'Express.js', 'APIs REST', 'REST APIs', 'Microsserviços', 'Microservices', 'WebSockets', 'Laravel', 'Django', 'Flask', 'Spring Boot', 'FastAPI', 'NestJS', 'GraphQL', 'gRPC', 'RabbitMQ', 'Kafka']],
    [isEn ? 'Frontend' : 'Frontend', ['React', 'Next.JS', 'Next.js', 'Flutter', 'Firebase', 'Vue.js', 'VueJS', 'Angular', 'Svelte', 'Tailwind CSS', 'Bootstrap', 'Styled Components', 'Redux', 'Zustand', 'HTML5', 'CSS3']],
    [isEn ? 'ML/AI' : 'ML/IA', ['TensorFlow', 'PyTorch', 'Engenharia de Features', 'Feature Engineering', 'NLP', 'LLM', 'AI Training', 'Scikit-learn', 'OpenCV', 'Pandas', 'NumPy', 'Hugging Face', 'LangChain', 'RAG']],
    [isEn ? 'Blockchain' : 'Blockchain', ['Contratos Inteligentes', 'Smart Contracts', 'Análise de Bytecode', 'Bytecode Analysis', 'Web3.py', 'Solidity', 'Ethers.js', 'Hardhat', 'Truffle']],
    [isEn ? 'DevOps/Tools' : 'DevOps/Ferramentas', ['Docker', 'Git', 'CI/CD', 'AWS', 'N8N', 'Swagger', 'Jest', 'Unit Testing', 'Code Review', 'Kubernetes', 'Terraform', 'Azure', 'GCP', 'Postman', 'Vercel', 'Netlify', 'GitHub Actions']]
  ] as const;

  const result: { category: string; items: string[] }[] = [];
  const remainingSkills = new Set(skills.map(c => c.trim().toLowerCase()));

  for (const [category, possibleItems] of definedGroups) {
    const itemsFound: string[] = [];
    
    for (const possible of possibleItems) {
      const originalSkill = skills.find(c => c.trim().toLowerCase() === possible.toLowerCase());
      if (originalSkill) {
        itemsFound.push(originalSkill);
        remainingSkills.delete(originalSkill.trim().toLowerCase());
      }
    }

    if (itemsFound.length > 0) {
      result.push({ category, items: itemsFound });
    }
  }

  if (remainingSkills.size > 0) {
    const otherItems = skills.filter(c => remainingSkills.has(c.trim().toLowerCase()));
    result.push({
      category: isEn ? 'Other Skills' : 'Outras Competências',
      items: otherItems
    });
  }

  return result;
}
