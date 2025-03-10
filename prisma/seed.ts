// // prisma/seed.ts

// const { Action, Resource } = require('@prisma/client');

// const { PrismaClient } = require('@prisma/client');
// const client = new PrismaClient();

// const roles = [{ name: 'Admin' }];

// const permissions = {
//   ADMIN: [
//     { resource: Resource.ALL, action: Action.ALL },
//   ],
// };

// async function seedRolesAndPermissions() {
//   try {
//     for (const role of roles) {
//       const createdRole = await client.teamRole.create({
//         data: { name: role.name },
//       });

//       const rolePermissions = permissions[role.name.toUpperCase()];
//       if (rolePermissions) {
//         for (const { resource, action } of rolePermissions) {
//           await client.rolePermission.create({
//             data: {
//               roleId: createdRole.id,
//               resource,
//               action,
//             },
//           });
//         }
//       }
//     }

//     console.log('Roles and permissions seeded successfully!');
//   } catch (error) {
//     console.error('Error seeding roles and permissions:', error);
//   } finally {
//     await client.$disconnect();
//   }
// }

// seedRolesAndPermissions()
//   .catch((e) => {
//     console.error(e);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await client.$disconnect();
//   });
