const neo4j = require('neo4j-driver');
const fs = require('fs');
const path = require('path');

const uri = 'bolt+s://db-35cd6d12.databases.cognodb.com';
const user = 'cognodb';
const password = 'f0340fcaf844a86bec8b31cf5463177f';

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

async function runSeed() {
    const session = driver.session();
    try {
        const seedPath = path.join(__dirname, 'scripts', 'seed.cypher');
        const cypherContent = fs.readFileSync(seedPath, 'utf-8');
        
        // Remove comments and split by semicolon
        const lines = cypherContent.split('\n')
            .filter(line => !line.trim().startsWith('//'))
            .join('\n');
            
        const statements = lines.split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);
            
        console.log(`Found ${statements.length} statements to execute.`);
        
        for (let i = 0; i < statements.length; i++) {
            console.log(`Executing statement ${i + 1}/${statements.length}...`);
            await session.run(statements[i]);
        }
        
        console.log('Successfully loaded seed.cypher into CognoDB!');
    } catch (err) {
        console.error('Error executing seed:', err);
    } finally {
        await session.close();
        await driver.close();
    }
}

runSeed();
